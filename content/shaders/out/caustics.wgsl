struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn modf2_0( x_0 : vec2<f32>,  y_0 : vec2<f32>) -> vec2<f32>
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var p_0 : vec2<f32> = modf2_0(fragCoord_0 / vec2<f32>(res_0.y) * vec2<f32>(6.2831854820251465f), vec2<f32>(6.2831854820251465f, 6.2831854820251465f)) - vec2<f32>(250.0f);
    var i_0 : vec2<f32> = p_0;
    var n_0 : i32 = i32(0);
    var c_0 : f32 = 1.0f;
    loop
    {
        if((n_0 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var _S1 : i32 = n_0 + i32(1);
        var tt_0 : f32 = (time_1 * 0.5f + 23.0f) * (1.0f - 3.5f / f32(_S1));
        var _S2 : f32 = i_0.x;
        var _S3 : f32 = i_0.y;
        var i_1 : vec2<f32> = p_0 + vec2<f32>(cos(tt_0 - _S2) + sin(tt_0 + _S3), sin(tt_0 - _S3) + cos(tt_0 + _S2));
        var c_1 : f32 = c_0 + 1.0f / length(vec2<f32>(p_0.x / (sin(i_1.x + tt_0) / 0.004999999888241291f), p_0.y / (cos(i_1.y + tt_0) / 0.004999999888241291f)));
        i_0 = i_1;
        n_0 = _S1;
        c_0 = c_1;
    }
    var v_0 : f32 = pow(abs(1.1699999570846558f - pow(c_0 / 5.0f, 1.3999999761581421f)), 8.0f);
    return vec4<f32>(saturate(vec3<f32>(0.0f, 0.34999999403953552f, 0.5f) + vec3<f32>(v_0, v_0, v_0) * vec3<f32>(0.80000001192092896f, 1.0f, 1.0f)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S4 : f32 = pos_0.x;
    var _S5 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S5 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    var _S6 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S4, _S5), u_0.resolution_0, u_0.time_0) );
    return _S6;
}

