struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var i_0 : i32 = i32(0);
    var h_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(3)))
        {
        }
        else
        {
            break;
        }
        var a_0 : f32 = f32(i_0) * 6.2831854820251465f / 3.0f + time_1 * 0.10000000149011612f;
        var d_0 : f32 = length(_S1 - vec2<f32>(0.60000002384185791f) * vec2<f32>(cos(a_0), sin(a_0)));
        var h_1 : f32 = h_0 + sin(d_0 * 30.0f - time_1 * 4.0f) / (1.0f + d_0 * 4.0f);
        i_0 = i_0 + i32(1);
        h_0 = h_1;
    }
    return vec4<f32>(mix(vec3<f32>(0.019999999552965164f, 0.10000000149011612f, 0.20000000298023224f), vec3<f32>(0.40000000596046448f, 0.85000002384185791f, 1.0f), vec3<f32>(saturate(h_0 * 0.5f + 0.5f))) + vec3<f32>((pow(saturate(h_0), 4.0f) * 0.5f)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S2 : f32 = pos_0.x;
    var _S3 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S3 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S3 = pos_0.y;
    }
    var _S4 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S2, _S3), u_0.resolution_0, u_0.time_0) );
    return _S4;
}

