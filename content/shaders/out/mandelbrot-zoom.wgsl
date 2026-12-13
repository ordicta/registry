struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var esc_0 : f32;
    var _S1 : vec2<f32> = vec2<f32>(-0.74364387989044189f, 0.13182590901851654f) + (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y) * vec2<f32>(exp(- modf1_0(time_1 * 0.25f, 9.0f))) * vec2<f32>(1.2000000476837158f);
    var z_0 : vec2<f32> = vec2<f32>(0.0f, 0.0f);
    var i_0 : i32 = i32(0);
    var n_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(200)))
        {
        }
        else
        {
            esc_0 = 0.0f;
            break;
        }
        var _S2 : f32 = z_0.x;
        var _S3 : f32 = z_0.y;
        var z_1 : vec2<f32> = vec2<f32>(_S2 * _S2 - _S3 * _S3, 2.0f * _S2 * _S3) + _S1;
        if(((dot(z_1, z_1)) > 256.0f))
        {
            z_0 = z_1;
            esc_0 = 1.0f;
            break;
        }
        var n_1 : f32 = n_0 + 1.0f;
        var _S4 : i32 = i_0 + i32(1);
        z_0 = z_1;
        i_0 = _S4;
        n_0 = n_1;
    }
    var sn_0 : f32 = n_0 - log2(log2(dot(z_0, z_0))) + 4.0f;
    var col_0 : vec3<f32>;
    if((esc_0 > 0.5f))
    {
        const _S5 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
        col_0 = palette_0(sn_0 * 0.019999999552965164f, _S5, _S5, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.10000000149011612f, 0.20000000298023224f));
    }
    else
    {
        col_0 = vec3<f32>(0.0f, 0.0f, 0.0f);
    }
    return vec4<f32>(col_0, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S6 : f32 = pos_0.x;
    var _S7 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S7 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S7 = pos_0.y;
    }
    var _S8 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S6, _S7), u_0.resolution_0, u_0.time_0) );
    return _S8;
}

