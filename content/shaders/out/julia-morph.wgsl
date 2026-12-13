struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var esc_0 : f32;
    var _S1 : f32 = time_1 * 0.20000000298023224f;
    var _S2 : vec2<f32> = vec2<f32>(0.78850001096725464f) * vec2<f32>(cos(_S1), sin(_S1));
    var z_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y) * vec2<f32>(1.2999999523162842f);
    var i_0 : i32 = i32(0);
    var n_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(120)))
        {
        }
        else
        {
            esc_0 = 0.0f;
            break;
        }
        var _S3 : f32 = z_0.x;
        var _S4 : f32 = z_0.y;
        var z_1 : vec2<f32> = vec2<f32>(_S3 * _S3 - _S4 * _S4, 2.0f * _S3 * _S4) + _S2;
        if(((dot(z_1, z_1)) > 64.0f))
        {
            z_0 = z_1;
            esc_0 = 1.0f;
            break;
        }
        var n_1 : f32 = n_0 + 1.0f;
        var _S5 : i32 = i_0 + i32(1);
        z_0 = z_1;
        i_0 = _S5;
        n_0 = n_1;
    }
    var sn_0 : f32 = n_0 - log2(log2(dot(z_0, z_0)));
    var col_0 : vec3<f32>;
    if((esc_0 > 0.5f))
    {
        const _S6 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
        col_0 = palette_0(sn_0 * 0.039999999105930328f + 0.5f, _S6, _S6, vec3<f32>(1.0f, 1.0f, 0.5f), vec3<f32>(0.80000001192092896f, 0.89999997615814209f, 0.30000001192092896f)) * vec3<f32>(saturate(sn_0 * 0.10000000149011612f));
    }
    else
    {
        col_0 = vec3<f32>(0.019999999552965164f, 0.0f, 0.05000000074505806f);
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
    var _S7 : f32 = pos_0.x;
    var _S8 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S8 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S8 = pos_0.y;
    }
    var _S9 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S7, _S8), u_0.resolution_0, u_0.time_0) );
    return _S9;
}

